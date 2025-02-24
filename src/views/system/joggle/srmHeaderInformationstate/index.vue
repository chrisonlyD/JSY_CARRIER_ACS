<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="送货单号" prop="deliveryNo" >
        <el-input
          v-model="queryParams.deliveryNo"
          placeholder="请输入送货单号"
          clearable
          style="width: 150px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="包材商NO/名称" prop="supplierCode" label-width="100px" >
        <el-input
          v-model="queryParams.supplierCode"
          placeholder="请输入包材商NO/名称"
          clearable
          style="width: 150px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="签收类型" prop="wttyp" label-width="60px">
        <el-select
          v-model="queryParams.wttyp"
          placeholder="请选择"
          clearable
          style="width: 80px"
        >
          <el-option key="1" label="签收" value="1" />
          <el-option key="2" label="拒收" value="2" />
          <el-option key="3" label="退货" value="3" />
          <el-option key="4" label="调拨" value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="系统来源" prop="systemSource" label-width="60px" >
        <el-select
          v-model="queryParams.systemSource"
          placeholder="请选择"
          clearable
          style="width: 80px"
        >
          <el-option key="SRM" label="SRM" value="SRM" />
          <el-option key="EWM" label="EWM" value="EWM" />
          <el-option key="MES" label="MES" value="MES" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否生成载具" prop="generateVehicleFlag" label-width="100px">
        <el-select
          v-model="queryParams.generateVehicleFlag"
          placeholder="请选择"
          clearable
          style="width: 100px"
        >
          <el-option key="0" label="未生成" value="0" />
          <el-option key="1" label="已生成" value="1" />
          <el-option key="2" label="pass" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange" @change="changeDate"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" >导出</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="informationList" @selection-change="handleSelectionChange" >
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="送货单号" align="center" prop="deliveryNo" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleDetail(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.deliveryNo }}</a>
        </template>
      </el-table-column>
      <el-table-column label="送货包材商" align="center" prop="supplierCode" min-width="200px" >
        <template v-slot="scope">
          {{ scope.row.supplierCode+'('+scope.row.supplierName+")" }}
        </template>
      </el-table-column>
      <el-table-column label="发货地" align="center" prop="productionLineStart" >
        <template v-slot="scope">
          {{ (scope.row.productionLineStart == null?"":scope.row.productionLineStart)+'/'+(scope.row.productionLineStartName == null?"":scope.row.productionLineStartName) }}
        </template>
      </el-table-column>
      <el-table-column label="收货地" align="center" prop="productionLineEnd"  min-width="200px">
        <template v-slot="scope">
          {{ (scope.row.productionLineEnd == null?"":scope.row.productionLineEnd)+'/'+(scope.row.productionLineEndName == null?"":scope.row.productionLineEndName) }}
        </template>
      </el-table-column>
      <el-table-column label="签收类型" align="center" prop="wttyp" >
        <template v-slot="scope">
        <el-tag v-if="scope.row.wttyp=='1'" type="" >签收</el-tag>
        <el-tag v-if="scope.row.wttyp=='2'" type="danger" >拒收</el-tag>
        <el-tag v-if="scope.row.wttyp=='3'" type="warning" >退货</el-tag>
        <el-tag v-if="scope.row.wttyp=='4'" type="success" >调拨</el-tag>
        <el-tag v-if="scope.row.systemSource=='EWM' && scope.row.wttyp!='1' && scope.row.wttyp!='2' && scope.row.wttyp!='3' && scope.row.wttyp!='4'" type="info" >未知</el-tag>
        <span v-if="scope.row.systemSource=='MES' || scope.row.systemSource=='SRM'" type="success" > -- </span>
      </template>
      </el-table-column>
      <el-table-column label="系统来源" align="center" prop="systemSource" />
      <el-table-column label="是否生成载具" align="center" prop="generateVehicleFlag" >
        <template v-slot="scope">
          <el-tag v-if="scope.row.generateVehicleFlag=='0'" type="danger" >未生成</el-tag>
          <el-tag v-if="scope.row.generateVehicleFlag=='1'" type="success" >已生成</el-tag>
          <el-tag v-if="scope.row.generateVehicleFlag=='2'" type="info" >pass</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template v-slot="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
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

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="generateVehiclelist" :loading="generateLoadFlag" :disabled="generateFlag">生成配套载具</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="deleteById()" :loading="loadingDelete">删除</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送货单NO" prop="deliveryNo" label-width="120px" >
              <el-input v-model="form.deliveryNo" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统来源" prop="systemSource" label-width="120px" >
              <el-input v-model="form.systemSource" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商NO" prop="supplierCode" label-width="120px">
              <el-input v-model="form.supplierCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="supplierName" label-width="120px" >
              <el-input v-model="form.supplierName" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发货地" prop="productionLineStart" label-width="120px">
              <el-input v-model="form.productionLineStart" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收货地" prop="productionLineEnd" label-width="120px" >
              <el-input v-model="form.productionLineEnd" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="制单时间" prop="createTime" label-width="120px">
              <el-input v-model="form.createTime" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="form.saleList" height="450">
          <el-table-column type="expand" v-if="form.systemSource == 'SRM' || form.systemSource == 'MES' || form.systemSource == 'srm' || form.systemSource == 'mes'">
            <template v-slot="scope">
              <el-table :data="scope.row.tbApiSrmDeliveryStatusInformationRowList" style="width: calc(100% - 47px)" class="two-list">
                <el-table-column  align="center" type="index"  width="48" ></el-table-column>
                <el-table-column prop="palletNo" label="托盘编码"></el-table-column>
                <el-table-column prop="packageQuantity" label="托盘包装数量"></el-table-column>
                <el-table-column prop="wholeFlag" label="是否整托">
                  <template v-slot="scope">
                  <dict-tag :options="dict.type.shifou" :value="scope.row.wholeFlag"/>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-table-column>
          <el-table-column label="送货单行号" align="center" key="deliveryDetailNo" prop="deliveryDetailNo" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="包材物料编码" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="包材物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="签收数量" align="center" key="signQuantity" prop="signQuantity" :show-overflow-tooltip="true" min-width="100px">
          </el-table-column>
          <el-table-column label="托盘NO" align="center" key="pallet" prop="pallet" :show-overflow-tooltip="true" min-width="100px" v-if="form.systemSource == 'EWM' || form.systemSource == 'ewm'">
          </el-table-column>
          <el-table-column label="类型" align="center" key="signType" prop="signType" :show-overflow-tooltip="true" min-width="100px"  v-if="form.systemSource == 'SRM' || form.systemSource == 'MES' || form.systemSource == 'srm' || form.systemSource == 'mes'">
            <template v-slot="scope">
                <dict-tag :options="dict.type.signtype" :value="scope.row.signType"/>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listStatus, getStatus,generateVehiclelist,deleteByIdAndSystemSource} from "@/api/system/ewmApi/status";

export default {
  name: "SrmHeaderInformationstate",
    dicts: [ 'srm_form_header_information','shifou','signtype'],
  data() {
    return {
      // 遮罩层
      loading: true,
      loadingDelete: false,
      loadingDetail:true,
      id: '',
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
      // 送货单接口表格数据
      informationList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      //生成配套载具标识
      generateFlag : true,
      generateLoadFlag: false,
      dateRange: [this.getCurrentDateStr(), this.getCurrentDateStr2()],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        deliveryNo: null,
        generateVehicleFlag: null,
        allotFlag: null,
        supplierCode: null,
        supplierName: null,
        productionLine: null,
        createTime: null,
        deliveryTime: null,
        systemSource: null,
        status: null,
        companyId: null
      },
      // 表单参数
      form: {
      },
      // 表单校验
      rules: {
        deliveryNo: [
          { required: true, message: "送货单号:唯一且不重复不能为空", trigger: "blur" }
        ],
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getList() {
      this.loading = true;
      listStatus(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.informationList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(res =>{
        this.loading = false;
      });
    },
    changeDate(){
      this.addDateRange(this.queryParams, this.dateRange)
    },
    getCurrentDateStr() {
      const now = new Date();
      const year = now.getFullYear();
      const month = (now.getMonth() ).toString().padStart(2, '0');
      const day = now.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    getCurrentDateStr2() {
      const now = new Date();
      const year = now.getFullYear();
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const day = now.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    generateVehiclelist(){
      this.$confirm('确定要生成配载载具吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if((this.form.systemSource=='EWM' || this.form.systemSource=='ewm') && !(this.form.wttyp=='1' || this.form.wttyp=='2' || this.form.wttyp=='3' || this.form.wttyp==='4')){
          this.$modal.msgError("操作失败，签收状态未知");
          return ;
        }
        let params = {
          deliveryNo : this.form.deliveryNo,
          systemSource : this.form.systemSource,
          deliveryTime :this.form.createTime
        };
        this.generateLoadFlag = true;
        generateVehiclelist(params).then(response => {
          this.getList();
          this.$modal.msgSuccess("操作成功");
          this.generateLoadFlag = false;
          this.open = false;
        }).catch(error => {
          this.generateLoadFlag = false;
          // this.$modal.msgSuccess("操作失败，"+error);
        });
      })
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        deliveryNo: null,
        allotFlag: null,
        supplierCode: null,
        supplierName: null,
        productionLine: null,
        deliveryTime: null,
        wttyp: null,
        systemSource: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        companyId: null,
        productionLineEnd:null,
        productionLineStart:null,

      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.queryParams.pageSize = 10;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [this.getCurrentDateStr(),this.getCurrentDateStr2()];
      this.resetForm("queryForm");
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
      this.title = "添加酒企送货单接口";
    },

    deleteById(){
      this.loadingDelete = true;
      let idd = this.id;
      this.$modal.confirm('是否确认删除').then(function() {
        return deleteByIdAndSystemSource(idd);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.loadingDelete = false;
        this.open = false;
      }).catch(() => {
        this.loadingDelete = false;
      });
    },


    /** 修改按钮操作 */
    handleDetail(row) {
      this.reset();
      this.id = row.id;
      if(row.generateVehicleFlag != '1'){
        //未生成
        this.generateFlag = false
      }else{
        //已生成
        this.generateFlag = true
      }
      this.form.wttyp=row.wttyp;
      this.form.deliveryNo=row.deliveryNo;
      this.form.supplierCode=row.supplierCode;
      this.form.supplierName=row.supplierName;
      this.form.systemSource=row.systemSource;
      this.form.productionLineStart=row.productionLineStart;
      this.form.productionLineEnd=row.productionLineEnd;
      this.form.createTime=row.createTime;
      this.form.deliveryTime=row.createTime;
      getStatus(row.deliveryNo,row.systemSource).then(response => {
          this.form.saleList = response.data;
          this.open = true;
          this.title = "酒企送货单签收详情";
     });

  },
  
  /** 导出按钮操作 */
    handleExport() {
      this.download('system/srm/status/exportDelivery', {
        ...this.queryParams
      }, `酒企送货单签收_${new Date().getTime()}.xlsx`)

    },
}
};
</script>
