<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="到货来源" prop="sourceType">
        <el-select  style="width: 150px"
                    v-model="queryParams.sourceType"
                    placeholder="请选择"
                    clearable
        >
          <el-option
            v-for="dict in dict.type.tb_warehousing_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="到货单NO" prop="arrivalCode" label-width="80px" >
        <el-input
        style="width: 150px"
          v-model="queryParams.arrivalCode"
          placeholder="请输入到货单NO"
          clearable
          @keyup.enter.native="handleQuery"

        />
      </el-form-item>
      <!-- <el-form-item label="送货单位NO" prop="customerCode" label-width="120px">
        <el-input
          style="width: 180px"
          v-model="queryParams.customerCode"
          placeholder="请输入送货单位NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->
      <el-form-item label="到达时间" prop="arrivalTime" >
        <el-date-picker clearable
        style="width: 210px"
          v-model="queryParams.arrivalTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择到达时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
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
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增</el-button>
      </el-col>
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-delete"-->
<!--          size="mini"-->
<!--          :disabled="multiple"-->
<!--          @click="handleDelete"-->
<!--          v-hasPermi="['warehousing:arrival:remove']"-->
<!--        >删除</el-button>-->
<!--      </el-col>-->
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['warehousing:arrival:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="arrivalList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="到货单NO" align="center" prop="arrivalCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"  style="font-style:italic;text-decoration:underline;">{{ scope.row.arrivalCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="来源类型" align="center" prop="sourceType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_warehousing_type" :value="scope.row.sourceType"/>
        </template>
      </el-table-column>
<!--      <el-table-column label="参考表名称" align="center" prop="refTableName" />-->
      <el-table-column label="关联单NO" align="center" prop="refTableCode" />
      <el-table-column label="送货单位" align="center" prop="tbCustomer.customerName" />
      <el-table-column label="到达时间" align="center" prop="arrivalTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arrivalTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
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
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm"  v-hasPermi="['warehousing:arrival:add']" :loading ="disOrde">生成到货单</el-button>
<!--          <el-button v-if="updateFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>-->
         <!-- <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button> -->
          <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
              <el-form-item label="到货单NO" prop="arrivalCode" label-width="120px">
                <el-input v-model="form.arrivalCode" placeholder="请输入到货单NO" style="width: 220px" disabled/>
              </el-form-item>
          </el-col>
          <el-col :span="12">
              <el-form-item label="到货来源" prop="sourceType" label-width="120px">
              <el-select style="width: 220px"
                         :disabled="dis"
                         v-model="form.sourceType"
                         placeholder="请选择到货来源"
                         clearable
                         @change="handleSelectionChangeSourceType"
              >
                <el-option
                  v-for="dict in dict.type.tb_warehousing_type"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="关联单NO" prop="refTableCode" label-width="120px" >
              <el-select v-model="form.refTableCode"  :disabled="dis" placeholder="请选择关联单NO" style="width: 220px" filterable @change="handleSelectionChangeOrderCode"  :loading="fromLoading">
                <el-option
                  v-for="item in refTableRCodeList"
                  :label="item"
                  :key="item"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户NO" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" placeholder="客户NO" style="width: 220px" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="默认库位" prop="defaultStorageLocation" label-width="120px">
              <el-input v-model="form.defaultStorageLocation" placeholder="请输入默认库位" style="width: 220px" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到达时间" prop="arrivalTime" label-width="120px">
              <el-date-picker clearable
                              :disabled="dis"
                              style="width: 220px"
                              v-model="form.arrivalTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择到达时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="billDesc" label-width="120px" >
              <el-input v-model="form.billDesc"  :disabled="dis" type="text" placeholder="请输入内容" style="width: 220px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人" prop="createBy" label-width="120px">
              <el-input v-model="form.createBy"  style="width: 220px" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-row>
              <el-col :span="24">
<!--                <el-button  type="primary" v-if="addMaterialFlag" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddMaterial" :disabled="multiple3">添加物料</el-button>-->
<!--                <el-button  type="primary" v-if="deleteMaterialFlag" icon="el-icon-remove-outline" size="mini" @click="handleDelete2" :disabled="multiple2">删除物料</el-button>-->
                <!-- <el-divider style="margin: 0px;"></el-divider> -->
              </el-col>
            </el-row>
            <el-table border :data="form.saleList" v-loading="loadingTable" :key="tableKey"  @selection-change="handMaterial2" height="300">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="150px"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="200px" />
              <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" min-width="160px"/>
              <!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="应收数量" align="center" key="receivableNum" prop="receivableNum"  :show-overflow-tooltip="true" min-width="80px" >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.receivableNum" type="text" size="small" disabled
                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入申请数量" required  />
                </template>
              </el-table-column>
              <el-table-column label="已到数量" align="center" key="receivedNum" prop="receivedNum"  :show-overflow-tooltip="true" min-width="80px" >

                <template slot-scope="scope">
                  <el-input   v-model="scope.row.receivedNum" type="text" size="small" disabled
                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" required  />
                </template>
              </el-table-column>
              <el-table-column  label="本次到货" align="center" key="arrivalNum" prop="arrivalNum"  :show-overflow-tooltip="true" min-width="80px" >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.arrivalNum" type="text" size="small" :disabled="dis" maxLength = '10'
                              oninput="value=value.replace(/^(0+)|[^\d]+/g,'')" placeholder="本次到货数量" required  />
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" key="remark" prop="remark"  :show-overflow-tooltip="true" min-width="80px">
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.remark" type="text" size="small" :disabled="dis" placeholder="备注说明" required  />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>

    <!------------------------------------------------------------------ 新增页面添加物料按钮弹出框 ---------------------------------------------------------->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelMaterial" @submit.native.prevent>
      <el-form :model="queryParamsMaterialCode"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item>
          <el-button type="primary" size="mini" @click="submitFormMaterial">确 定 &nbsp;&nbsp;&nbsp;</el-button>
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName" >
          <el-input
            v-model="queryParamsMaterialCode.materialName"
            placeholder="物料NO/物料名称"
            clearable
            @keyup.enter.native="handleQueryMaterial"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable3" @selection-change="handMaterial" height="300">
        <el-table-column type="selection" label="序号" width="100" align="center" />
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true"/>
        <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"  :show-overflow-tooltip="true" />
      </el-table>
      <pagination
        v-show="totalMaterial>0"
        :total="totalMaterial"
        :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize"
        @pagination="handleSelectionChangeMaterial"
      />
    </el-dialog>

  </div>
</template>

<script>
import { listArrival, getArrival, delArrival, addArrival, updateArrival ,getArrivalCodeAndCreate,getOrderDetailList,getOrderDetailList4,getArrivalDetails} from "@/api/system/logistics/warehousing/arrival";
import {  listOrder22,upPurchaseOrderStatus } from '@/api/system/purchase/order'
import { SelectionChangeMaterial } from '@/api/system/purchase/apply'
import { listEwmTransData, getEwmTransData} from "@/api/system/ewmApi/ewmData";
import {getStatistics } from "@/api/system/webSocket";
import {listDelivery1,getDeliveryDetailPos} from "@/api/system/logistics/outbound/delivery";
export default {
  name: "Arrival",
  dicts: ['tb_warehousing_type'],
  data() {
    return {
      fromLoading:false,
      showReceivedNum:true,
      dis:false,
      addMaterialFlag:true,
      deleteMaterialFlag:true,
      currentDataRefTableCode:null,
      currentDataId:null,
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
      openMaterial:false,
      loadingTable:true,
      loadingTable3:true,
      multipleSelection:[],
      multipleSelection2:[],
      disOrde: false,
      //新增页面添加物料弹出库总条数
      totalMaterial:0,
      // 非多个禁用
      multiple2: true,
      multiple3: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 选择物料界面所有的物料数据
      materialList: [],
      //表格刷新key
      tableKey: 0,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 到货单管理表格数据
      arrivalList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 日期范围
      dateRange: [],
      //已经添加过的关联表订单CODE列表
      inArrivalrefTableCodeList:[],
      //关联表NO列表
      refTableRCodeList:[],
      //客户存放list
      customerList:[],
      //客户Name存放list
      customerNameList:[],
      //客户CODE和Name组合存放list
      customerCodeAndNameList:[],
      //客户CODE存放list
      customerCodeList:[],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        arrivalCode: null,
        sourceType: null,
        customerCode: null,
        arrivalTime: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      //查询采购订单表CODE
      queryParamsOrder: {
        orderStatus:'shtg',
      },
            //查询采购订单表CODE
            queryParamsOrder1: {
        orderStatus:null,
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode:{
        pageNum: 1,
        pageSize: 10,
        materialCode:null,
        materialName:null,
        customerType: null,
        //开始与结束日期的值
        // dateRange: [],
      },
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
      },
      // 表单校验
      rules: {
        sourceType: [
          { required: true, message: "请选择到货来源", trigger: "blur" }
        ],
        refTableCode: [
          { required: true, message: "请选择关联单NO", trigger: "blur" }
        ],
        arrivalTime: [
          { required: true, message: "请选择到达时间", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      var newArr = this.form.saleList.filter((v) => this.multipleSelection2.every((val) => val.materialCode!= v.materialCode));
      // this.form.saleList = newArr;
      this.$modal.msgSuccess("删除成功");
      this.form.saleList = newArr;
      this.$forceUpdate();
      this.loadingTable = false;
    },
    /** 重置新增表格按钮操作 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleSelectionChangeMaterial();
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.loadingTable3 = true;
      let ids = [];
      if (this.form.saleList!=null){
        for(var i=0; i<this.form.saleList.length ;i++){
          ids.push(this.form.saleList[i].id)
        }
      }
      this.queryParamsMaterialCode.ids = ids+'';
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
          // if (this.form.saleList!=null) {
          //   let newArr = this.materialList.filter((x) => !this.form.saleList.some((item) => x.materialCode === item.materialCode));
          //   this.materialList = newArr;
          // }
        this.totalMaterial = response.total;
        this.loadingTable3 = false;
      });
    },
    handMaterial(val) {
      this.multipleSelection = val;
    },
    //新增页面表格数据多选框内容
    handMaterial2(val) {
      this.multipleSelection2 = val;
      this.multiple2 = !val.length
    },
    /** 新增物料界面确定按钮 */
    submitFormMaterial() {
      if(this.form.saleList == undefined || this.form.saleList .length <= 0){
        this.form.saleList = this.multipleSelection;
        this.$modal.msgSuccess("添加物料成功");
        this.queryParamsMaterialCode.materialName = "";
        this.openMaterial= false;
      }else{
        for(let i = 0; i<this.multipleSelection.length;i++){
          for(let j=0;j<this.form.saleList.length;j++){
            if(this.form.saleList[j].materialCode == this.multipleSelection[i].materialCode){
              this.$modal.msgError("选中数据有已经被添加的");
              return ;
            }
          }
        }
        for(let i = 0; i<this.multipleSelection.length;i++){
          this.form.saleList.push(this.multipleSelection[i]);
        }
        this.$modal.msgSuccess("添加物料成功");
        this.queryParamsMaterialCode.materialName = "";
        this.openMaterial= false;
      }

    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
    },
    //关闭选择物料界面
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
    },
    //添加物料操作按钮
    handleAddMaterial() {
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();
    },
    /** 查询到货单管理列表 */
    getList() {
      this.loading = true;
      listArrival(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.arrivalList = response.rows;
        for (let i = 0;i<response.rows.length;i++){
          this.inArrivalrefTableCodeList.push(response.rows[i].refTableCode);
        }
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        arrivalCode: null,
        sourceType: null,
        refTableName: null,
        refTableCode: null,
        customerCode: null,
        arrivalTime: null,
        defaultStorageLocation: null,
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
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
      this.showReceivedNum = true;
      this.dis = false;
      this.addFlag=true;
      this.updateFlag=false;
      this.deleteFlag=false;
      this.addMaterialFlag = true;
      this.deleteMaterialFlag = true;
      this.reset();
      this.open = true;
      this.refTableRCodeList=[];
      this.title = "新增到货单";
      getArrivalCodeAndCreate().then(response => {
        this.form.arrivalCode = response.data.arrivalCode;
        this.form.createBy = response.data.createBy;
        this.form.defaultStorageLocation="品质检验库";
      });
      this.loadingTable=false;
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.showReceivedNum = false;
      this.dis = true;
      this.addFlag=false;
      this.updateFlag=true;
      this.deleteFlag=true;
      this.addMaterialFlag = false;
      this.deleteMaterialFlag = false;
      let code = row.arrivalCode;
      const id = row.id || this.ids
      this.currentDataId = id;
      this.currentDataRefTableCode = row.refTableCode;
      getArrival(id).then(response => {
        this.form = response.data;
        this.form.customerCode = response.data.tbCustomer.customerCode + '(' + response.data.tbCustomer.customerName +')';
        this.form.defaultStorageLocation = "品质检验库";
        getArrivalDetails(code).then(response =>{
          this.form.saleList = response.data;

            this.$forceUpdate();
          this.open = true;
          this.title = "到货单详情";
          this.loadingTable=false;
        })

      });
    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      if(!this.validateTableDataTop()){
        this.disOrde = false;
        return;
      }
      if (this.form.saleList.length>0){
        for (let i = 0; i < this.form.saleList.length; i++) {
          if (!this.form.saleList[i].arrivalNum){
            this.$set(this.form.saleList[i],"arrivalNum",0);
          }
        }
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            //修改到货单
            let index = null;
            if (this.form.customerCode !=null){
              for (var i = 0; i < this.form.customerCode.length; i++) {
                if (this.form.customerCode[i] == '(') {
                  index = i;
                }
              }
              this.form.customerCode = this.form.customerCode.slice(0, index)
            }
            updateArrival(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
            });
          } else {
            //新增到货单
            let index = null;
            if (this.form.customerCode !=null) {
              for (var i = 0; i < this.form.customerCode.length; i++) {
                if (this.form.customerCode[i] == '(') {
                  index = i;
                }
              }
              this.form.customerCode = this.form.customerCode.slice(0, index)
            }
            let a = 0;
            let b = 0;
            for (let i = 0; i < this.form.saleList.length; i++) {
              a = a + parseInt(this.form.saleList[i].receivableNum ) ;
              b = b + parseInt(this.form.saleList[i].arrivalNum ) +parseInt( this.form.saleList[i].receivedNum) ;
            }
            if (a==b){
              let code = this.form.refTableCode
              upPurchaseOrderStatus(code).then(response => {
                // this.$modal.msgSuccess("已自动修改本采购订单状态为“采购完成”");
              });
            }
            addArrival(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
              getStatistics().then(response => {
			        });
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }
        }
      });
    },
    //新增时数据校验
    validateTableDataTop(){

      if(!this.form.sourceType) {
        this.$modal.msgError("请选择到货来源");
        return false;
      }else if(!this.form.refTableCode) {
        this.$modal.msgError("请输入关联单NO");
        return false;
      }else if(!this.form.arrivalTime) {
        this.$modal.msgError("请选择到达时间");
        return false;
      }
      if (this.form.saleList!=null){
        let c = 0;
        for(let i=0;i<this.form.saleList.length;i++){
          // if(!this.form.saleList[i].arrivalNum || this.form.saleList[i].arrivalNum == null  ){
          //   this.$modal.msgError("操作失败!请填写本次到货数量");
          //   return false;
          // }

          var a = parseInt(this.form.saleList[i].arrivalNum) + parseInt(this.form.saleList[i].receivedNum) ;
          var b = parseInt(this.form.saleList[i].receivableNum);
          c = parseInt(c) + parseInt(this.form.saleList[i].arrivalNum);
          if(a>b){
            this.$modal.msgError("操作失败!到货数量大于应收数量");
            return false;
          }
        }
        if (c == 0){
          this.$modal.msgError("操作失败!本次到货总数为0");
          return false;
        }
        return true;
      }else {
        return true;
      }

    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除？').then(function() {
        return delArrival(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.inArrivalrefTableCodeList.pop(this.currentDataRefTableCode);
        this.cancel();
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('warehousing/arrival/export', {
        ...this.queryParams
      }, `arrival_${new Date().getTime()}.xlsx`)
    },
    //通过关联表Code查询表格数据
    handleSelectionChangeOrderCode(val){
      this.showReceivedNum=true;
      if(this.form.sourceType=="xhzlhs"){
        //循环租赁回收
        this.showReceivedNum=false;
        const djh = val;
        getEwmTransData(djh).then(response => {
        this.form.customerCode=response.data.distilleryNo+"("+response.data.customerName+")";
        this.form.saleList = response.data.tbEwmTransDataDetailMaterial;
        this.form.saleList = this.form.saleList.map(item=>({
          receivableNum:parseInt(item.qty),
          materialCode:item.matnr2,
          materialName:item.materialName,
          materialSpecification:item.materialSpecification,
          remark:item.remark,
          receivedNum:parseInt(item.arrivalNum),
          arrivalNum:parseInt(item.qty)-parseInt(item.arrivalNum),


        }))
        this.loadingTable = false;
        this.tableKey = Math.random();
      });
      }else if(this.form.sourceType=="jtzlhs"){
        //静态租赁回收
        const deliveryCode = val;
        getDeliveryDetailPos(deliveryCode).then(response => {

          for(let a =0; a<response.data.tbDeliveryDetailPos.length;a++){
              if(parseInt(response.data.tbDeliveryDetailPos[a].receivedNum) === parseInt(response.data.tbDeliveryDetailPos[a].deliveryNum)){
                response.data.tbDeliveryDetailPos.splice(a,1)
              }
          }
          this.form.customerCode=response.data.receiveCustomerCode;
        this.form.saleList = response.data.tbDeliveryDetailPos;
        this.form.saleList = this.form.saleList.map(item=>({
          receivableNum:parseInt(item.deliveryNum),
          materialCode:item.materialCode,
          materialName:item.materialName,
          materialSpecification:item.materialSpecification,
          remark:item.remark,
          receivedNum:parseInt(item.receivedNum),
          arrivalNum:parseInt(item.deliveryNum)-parseInt(item.receivedNum),

        }))
        this.loadingTable = false;
        this.tableKey = Math.random();
      });
      }else{
        //来料采购
        let index;
      for(let i=0;i<this.refTableRCodeList.length;i++){
        if(val==this.refTableRCodeList[i]){
          index = i;
          break;
        }
      }

      this.form.customerCode = this.customerCodeAndNameList[index];
      const orderCode = val;
      getOrderDetailList4(orderCode).then(response => {
        this.form.saleList = response.data;
        this.form.saleList = this.form.saleList.map(item=>({
          receivableNum:parseInt(item.purchaseNum),
          materialCode:item.materialCode,
          materialName:item.materialName,
          materialSpecification:item.materialSpecification,
          remark:item.remark,
          receivedNum:parseInt(item.receivedNum==null?0:item.receivedNum),
          // arrivalNum:item.remainNum - 0,
        }))
        this.loadingTable = false;
        this.tableKey = Math.random();

        for(let a =0; a<this.form.saleList.length;a++){
          // if(this.form.saleList[a].receivedNum==null){
          //   this.form.saleList[a].receivedNum=0
          // }
            if(this.form.saleList[a].receivedNum===this.form.saleList[a].receivableNum){
                this.form.saleList.splice(a,1)
            }
        }
      });
      }

    },
    handleSelectionChangeSourceType(val){
       this.fromLoading=true;
      this.form.customerCode =null;
      this.refTableRCodeList=[];
      this.form.refTableCode=null;
      if (val == "llcg"){
        //来料采购
        listOrder22(this.queryParamsOrder).then(response => {
          this.refTableRCodeList=[];
          this.customerCodeAndNameList=[];
          for(let i = 0; i<response.rows.length; i++){
            this.refTableRCodeList.push(response.rows[i].purchaseOrderCode);
            this.customerList.push(response.rows[i].tbCustomer);
            this.customerCodeList.push(response.rows[i].tbCustomer.customerCode);
            this.customerCodeAndNameList.push(response.rows[i].tbCustomer.customerCode +'('+ response.rows[i].tbCustomer.customerName +')');
          }
          this.fromLoading=false;
          //去掉已经添加过的CODE
          // let newArr = this.refTableRCodeList.filter((x) => !this.inArrivalrefTableCodeList.some((item) => x === item));

          // for(var k = 0;k < this.inArrivalrefTableCodeList.length; k++) {
          //   for(var j = 0; j < this.refTableRCodeList.length; j++) {
          //     if(this.refTableRCodeList[j] === this.inArrivalrefTableCodeList[k]) {
          //       this.refTableRCodeList.splice(j,1);
          //       j--;
          //     }
          //   }
          // }
        });
      }else if (val == "jtzlhs"){
        //静态租赁回收
        this.queryParamsOrder1.orderStatus=this.form.sourceType
        listDelivery1(this.queryParamsOrder1).then(response => {
          this.refTableRCodeList=[];
          this.customerCodeAndNameList=[];
          for(let i = 0; i<response.rows.length; i++){
            this.refTableRCodeList.push(response.rows[i].deliveryCode);
          }
          this.fromLoading=false;
        });
      }
      else if (val == "jtzlth"){
        //静态租赁退货
      }
      else if (val == "xhzlhs"){
       //循环租赁回收
        this.queryParamsOrder1.orderStatus=this.form.sourceType
        listEwmTransData(this.queryParamsOrder1).then(response => {
          this.refTableRCodeList=[];
          this.customerCodeAndNameList=[];
          for(let i = 0; i<response.rows.length; i++){
            this.refTableRCodeList.push(response.rows[i].djh);
          }
          this.fromLoading=false;
        });
      }
      else if (val == "xsth"){
        //销售退货
      }
      else if (val == "qtrk"){
        //其他入库
      }
      else{
       this.refTableRCodeList=[];
       this.form.customerCode=null;
       this.form.refTableCode=null;
       this.form.saleList=[];
       this.$forceUpdate();
      }

    },

  }
};
</script>
