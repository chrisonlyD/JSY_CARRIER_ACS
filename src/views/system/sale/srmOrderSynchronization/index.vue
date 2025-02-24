<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="订单号" prop="esPoNumber" label-width="50px">
        <el-input
          v-model="queryParams.esPoNumber"
          placeholder="请输入订单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="供应商名称" prop="supplierName">
        <el-input
          v-model="queryParams.supplierName"
          placeholder="请输入供应商名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status" label-width="60px">
        <el-select v-model="queryParams.status" placeholder="状态" clearable style="width: 100px" @keyup.enter.native="handleQuery">
          <el-option v-for="dict in dict.type.ordersynchronizationrow" :key="dict.value" :label="dict.label"
                     :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 200px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:srmOrder:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="synchronizationList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" min-width="50px"/>
      <el-table-column label="SRM订单号" align="center" prop="esPoNumber" min-width="150px">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"  style="font-style:italic;text-decoration:underline;">{{ scope.row.esPoNumber }}</a>
        </template>
      </el-table-column>

      <el-table-column label="成品料号" align="center" key="finishedProductItemNo" prop="finishedProductItemNo" :show-overflow-tooltip="true" min-width="100px" />
      <el-table-column label="成品物料描述" align="center" key="finishedProductItemDescribe" prop="finishedProductItemDescribe" :show-overflow-tooltip="true" min-width="300px"/>
      <el-table-column label="包材物料编码" align="center" key="itemCode" prop="itemCode" :show-overflow-tooltip="true" min-width="100px" >
        <template slot-scope="scope">
           <a href="javascript:void(0);" @click="handleUpdate1(scope.row)"  style="font-style:italic;text-decoration:underline;">{{ scope.row.itemCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="包材物料名称" align="center" key="itemName" prop="itemName" :show-overflow-tooltip="true" min-width="300px" />
      <el-table-column label="单位编码" align="center" key="esUomCode" prop="esUomCode" :show-overflow-tooltip="true" min-width="80px" />
      <el-table-column label="单位名称" align="center" key="esUomName" prop="esUomName" :show-overflow-tooltip="true" min-width="80px" />
      <el-table-column label="需求数量" align="center" key="quantity" prop="quantity" :show-overflow-tooltip="true" min-width="100px" fixed="right" />
      <el-table-column label="需求套数" align="center" key="needTorrQty" prop="needTorrQty" :show-overflow-tooltip="true" min-width="110px" fixed="right" />
      <el-table-column label="已生成套数" align="center" key="generatedQuantity" prop="generatedQuantity" :show-overflow-tooltip="true" min-width="110px" fixed="right" />
      <el-table-column label="剩余套数" align="center" key="remainTorrQty" prop="remainTorrQty" :show-overflow-tooltip="true" min-width="110px" fixed="right" />
      <el-table-column label="需求日期" align="center" key="needByDate" prop="needByDate" :show-overflow-tooltip="true" min-width="120px" />
      <el-table-column label="供应商编码" align="center" prop="esSupplierCode" />
      <el-table-column label="供应商名称" align="center" prop="supplierName"  min-width="200"/>
      <el-table-column label="是否启用载具" align="center" prop="enableVehicle"  min-width="120">
        <template v-slot="scope">
          <dict-tag :options="dict.type.shifou" :value="scope.row.enableVehicle"/>
        </template>
      </el-table-column>
      <el-table-column label="是否启用三方物流" align="center" prop="enableThirdLogistics"  min-width="120">
        <template v-slot="scope">
          <dict-tag :options="dict.type.shifou" :value="scope.row.enableThirdLogistics"/>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="创建时间" align="center" prop="creationDate" width="150">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.creationDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="更新时间" align="center" prop="lastUpdateDate" width="150">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.lastUpdateDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100px" fixed="right">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.ordersynchronizationrow" :value="scope.row.status"/>
        </template>
      </el-table-column>

    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

     <!--------------------------------------------- 添加或修改到货单管理对话框 -------------------------------------------------------------------------->
     <el-dialog center :title="title" :visible.sync="open"  width="75%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
              <el-form-item label="SRM订单号" prop="esPoNumber" label-width="120px">
                <el-input v-model="form.esPoNumber" placeholder="SRM订单号" style="width: 100%" disabled/>
              </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="supplierName" label-width="120px">
              <el-input v-model="form.supplierName" placeholder="供应商名称" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
            <el-table border :data="form.saleList"     height="300">
              <el-table-column label="序号" align="center" type="index" />
              <el-table-column label="SRM订单行号" align="center" key="esPoLineNum" prop="esPoLineNum" :show-overflow-tooltip="true"  min-width="150px"/>
              <el-table-column label="成品料号" align="center" key="finishedProductItemNo" prop="finishedProductItemNo" :show-overflow-tooltip="true" min-width="100px" />
              <el-table-column label="成品物料描述" align="center" key="finishedProductItemDescribe" prop="finishedProductItemDescribe" :show-overflow-tooltip="true" min-width="300px"/>
              <el-table-column label="包材物料编码" align="center" key="itemCode" prop="itemCode" :show-overflow-tooltip="true" min-width="100px" />
              <el-table-column label="包材物料名称" align="center" key="itemName" prop="itemName" :show-overflow-tooltip="true" min-width="300px" />
              <el-table-column label="单位编码" align="center" key="esUomCode" prop="esUomCode" :show-overflow-tooltip="true" min-width="80px" />
              <el-table-column label="单位名称" align="center" key="esUomName" prop="esUomName" :show-overflow-tooltip="true" min-width="80px" />
              <el-table-column label="需求数量" align="center" key="quantity" prop="quantity" :show-overflow-tooltip="true" min-width="100px" />
              <el-table-column label="需求日期" align="center" key="needByDate" prop="needByDate" :show-overflow-tooltip="true" min-width="120px" />
            </el-table>
      </el-form>
    </el-dialog>

    <!-- 点击包材编码弹出框 -->

     <el-dialog center :title="title1" :visible.sync="open1"  width="65%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel1" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde" :disabled="multiple1">生成销售订单</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel1">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form1" :model="form1" :rules="rules1" label-width="80px">
        <el-row>
          <el-col :span="12">
              <el-form-item label="SRM订单号" prop="esPoNumber" label-width="120px">
                <el-input v-model="form1.esPoNumber" placeholder="SRM订单号" style="width: 100%" disabled/>
              </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="需求日期" prop="needByDate" label-width="120px">
              <el-input v-model="form1.needByDate" placeholder="需求日期" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row>
          <el-col :span="12">
              <el-form-item label="成品料号" prop="finishedProductItemNo" label-width="120px">
                <el-input v-model="form1.finishedProductItemNo" placeholder="成品料号" style="width: 100%" disabled/>
              </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="成品物料描述" prop="finishedProductItemDescribe" label-width="120px">
              <el-input v-model="form1.finishedProductItemDescribe" placeholder="成品物料描述" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
              <el-form-item label="包材编码" prop="itemCode" label-width="120px">
                <el-input v-model="form1.itemCode" placeholder="包材编码" style="width: 100%" disabled/>
              </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材名称" prop="itemName" label-width="120px">
              <el-input v-model="form1.itemName" placeholder="包材名称" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row >
          <el-col :span="12">
            <el-form-item label="客户NO" prop="esSupplierCode" label-width="120px">
              <el-input v-model="form1.esSupplierCode" placeholder="客户编码" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户名称" prop="supplierName" label-width="120px">
              <el-input v-model="form1.supplierName" placeholder="客户名称" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">
            <el-form-item label="订单级别" prop="orderLevel" label-width="120px">
              <el-select style="width:100%" v-model="form1.orderLevel" placeholder="订单级别" clearable>
                <el-option v-for="dict in dict.type.sale_order_level" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="订单类型" prop="orderType" label-width="100px">
              <el-select style="width:100%" v-model="form1.orderType" placeholder="订单类型" clearable>
                <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
              <el-form-item label="需求数量" prop="quantity" label-width="120px">
                <el-input v-model="form1.quantity" placeholder="需求数量" style="width: 100%" disabled/>
              </el-form-item>
          </el-col>
        </el-row>
        <el-row >
          <el-col :span="12">
            <el-form-item label="需求套数" prop="needTorrQty" label-width="120px">
              <el-input v-model="form1.needTorrQty" placeholder="需求套数" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="已生成套数" prop="generatedQuantity" label-width="120px">
              <el-input v-model="form1.generatedQuantity" placeholder="已生成套数" style="width: 100%"  disabled/>
            </el-form-item>
          </el-col>
      </el-row>
      <el-row >
          <el-col :span="12">
            <el-form-item label="订单套数" prop="orderTao" label-width="120px">
              <el-input v-model="form1.orderTao" placeholder="订单套数" style="width: 100%" @input="getTotalPrice1()"  oninput="value=value.replace(/[^\d]/g,'')"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="剩余套数" prop="remainTorrQty" label-width="120px">
              <el-input v-model="form1.remainTorrQty" placeholder="剩余套数" style="width: 100%"  disabled/>
            </el-form-item>
          </el-col>
      </el-row>
      <el-table border :data="form1.saleList"  height="300" :key=key>
        <el-table-column label="序号" align="center" type="index" />
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
          :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
          :show-overflow-tooltip="true" />
        <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
          :show-overflow-tooltip="true" />
          <el-table-column label="单套数量 " align="center" key="materialNum" prop="materialNum" min-width="100px"
          :show-overflow-tooltip="true" />
        <el-table-column label="订单数量" align="center" key="saleNum" prop="saleNum" min-width="100px">
        </el-table-column>
            </el-table>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import {
  listSynchronization,
  getSynchronization,
  addSynchronization,
  updateSynchronization,
  closeOrder
} from "@/api/system/sale/synchronization";
import {getGgroupTemplate} from "@/api/system/groupTemplate"
export default {
  name: "SrmOrderSynchronization",
  dicts: [ 'sale_order_type', 'sale_order_level','ordersynchronizationrow','shifou'],
  data() {
    return {
      closeLoading:false,
      multiple1:true,
      disOrde: false,
      key:0,
      loadingTable4: true,
      // 遮罩层
      loading: true,
      loadingTable:true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 日期范围
      dateRange: [],
      // 总条数
      total: 0,
      // 【请填写功能名称】表格数据
      synchronizationList: [],
      // 弹出层标题
      title: "",
      // 弹出层标题
      title1: "",
      // 是否显示弹出层
      open: false,
      // 是否显示弹出层
      open1: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        esPoNumber: null,
        esSupplierCode: null,
        supplierName: null,
        creationDate: null,
        lastUpdateDate: null,
        status: '0',
        companyId: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      // 表单参数
      form: {},
        // 表单参数
      form1: {},
      // 表单校验
      rules: {
        esPoNumber: [
          { required: true, message: "erp订单号", trigger: "blur" }
        ],
        esSupplierCode: [
          { required: true, message: "供应商编码不能为空", trigger: "blur" }
        ],
      },
      rules1: {
        orderTao: [
          { required: true, message: "请填写生成订单套数", trigger: "blur" }
        ],
        orderType: [
          { required: true, message: "请选择订单类型", trigger: "blur" }
        ],
        orderLevel: [
          { required: true, message: "请选择订单级别", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 导出按钮操作 */
    handleExport() {
      this.download('/system/sale/synchronization/export', {
        ...this.queryParams
      }, `srmOrder_${new Date().getTime()}.xlsx`)
    },
    /** 查询【请填写功能名称】列表 */
    getList() {
      this.loading = true;
      listSynchronization(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.synchronizationList = response.rows;
        this.synchronizationList.forEach(item => {
          if (item.status !== '3') {
            if (item.remainTorrQty === 0) {
              // 如果剩余套数为0，则表示已发货
              item.status = 1;
            } else {
              // 其他情况都是待发货
              item.status = 0;
            }
          }
        })
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 取消按钮
    cancel1() {
      this.open1 = false;
      this.disOrde=false;
      this.multiple1=true;
      this.reset1();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        esPoNumber: null,
        esSupplierCode: null,
        supplierName: null,
        creationDate: null,
        lastUpdateDate: null,
        remark: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        delFlag: null,
        companyId: null,
        versionFlag: null,
        saleList:[]
      };
      this.resetForm("form");
    },
       // 表单重置
       reset1() {
      this.form1 = {
        id: null,
        orderType:null,
        esPoNumber: null,
        esSupplierCode: null,
        supplierName: null,
        creationDate: null,
        lastUpdateDate: null,
        remark: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        delFlag: null,
        companyId: null,
        versionFlag: null,
        saleList:[],
        orderTao:null,
        generatedQuantity:null
      };
      this.resetForm("form1");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange = [];
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "SRM采购订单详情";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.form.esPoNumber=row.esPoNumber;
      this.form.supplierName=row.supplierName;
      const id = row.id || this.ids
     getSynchronization(row.esPoNumber).then(response => {
        this.form.saleList = response.data;

        this.open = true;
        this.title = "SRM采购订单详情";
      });
    },

     /** 点击包材编码 */
     handleUpdate1(row) {
      if(row.status!=2){
        this.multiple1=false;
      }
      this.reset1();
      this.form1.finishedProductItemNo=row.finishedProductItemNo;
      this.form1.finishedProductItemDescribe=row.finishedProductItemDescribe;
      this.form1.itemCode=row.itemCode;
      this.form1.itemName=row.itemName;
      this.form1.esPoNumber=row.esPoNumber;
      this.form1.quantity=row.quantity;
      this.form1.needByDate=row.needByDate;
      this.form1.esSupplierCode=row.esSupplierCode;
      this.form1.generatedQuantity=row.generatedQuantity;
      this.form1.supplierName=row.supplierName
      getGgroupTemplate(row.itemCode).then(response =>{
        this.form1.saleList=response.rows;
        for(let a =0;a< this.form1.saleList.length;a++){
         // this.$set(this.form1.saleList[a],"saleNum",0)
          this.form1.saleList[a].saleNum=0
      }
        this.open1 = true;
        this.title1 = "SRM采购订单生成销售订单";
      });



    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form1"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
          } else {
            this.disOrde=true;
            addSynchronization(this.form1).then(response => {
              this.$modal.msgSuccess("新增销售订单成功");
              this.disOrde=false;
              this.open1 = false;
              this.getList();
            }).catch(error => {
                this.disOrde=false;
            })
          }
        }
      });
    },

    //输入订单套数改变物料数量
    getTotalPrice1(){

      for(let a =0;a< this.form1.saleList.length;a++){
          //this.$set(this.form1.saleList[a],"saleNum",Number(this.form1.saleList[a].materialNum) * Number(this.form1.orderTao))
          this.form1.saleList[a].saleNum=Number(this.form1.saleList[a].materialNum) * Number(this.form1.orderTao)
      }
      this.key = Math.random();
    }

  }
};
</script>
