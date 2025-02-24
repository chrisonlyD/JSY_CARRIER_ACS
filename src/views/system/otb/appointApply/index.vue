<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="预约单号" prop="bookingCode">
        <el-input
          v-model="queryParams.bookingCode"
          placeholder="请输入预约单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="月台号" prop="dockNo">
        <el-input
          v-model="queryParams.dockNo"
          placeholder="请输入月台号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="地区编码" prop="landCode">
        <el-input
          v-model="queryParams.landCode"
          placeholder="请输入地区编码"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="库区编码" prop="storeAreaCode">
        <el-input
          v-model="queryParams.storeAreaCode"
          placeholder="请输入库区编码"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="承运商" prop="carrierName">
        <el-input
          v-model="queryParams.carrierName"
          placeholder="请输入承运商"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="调度单号" prop="shipmentCode">
        <el-input
          v-model="queryParams.shipmentCode"
          placeholder="请输入调度单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="司机姓名" prop="driverName">
        <el-input
          v-model="queryParams.driverName"
          placeholder="请输入司机姓名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="司机手机" prop="driverPhone">
        <el-input
          v-model="queryParams.driverPhone"
          placeholder="请输入司机手机"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="车牌号" prop="carNo">
        <el-input
          v-model="queryParams.carNo"
          placeholder="请输入车牌号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="挂车号" prop="trailerNo">
        <el-input
          v-model="queryParams.trailerNo"
          placeholder="请输入挂车号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <br/>

      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 210px"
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
          v-hasPermi="['otb:appointApply:add']"
        >新增预约申请</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['otb:appointApply:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['otb:appointApply:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['otb:appointApply:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="applyList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
<!--      <el-table-column label="ID" align="center" prop="id" />-->
      <el-table-column label="预约单号" align="center" prop="bookingCode" width="200px" fixed="left" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"   style="font-style:italic;text-decoration:underline;">{{ scope.row.bookingCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="月台类型" align="center" prop="dockType" width="80px">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.dockType==='0'" type="success">自动月台</el-tag>
          <el-tag v-if="scope.row.dockType==='1'" type="info">人工月台</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="月台号" align="center" prop="dockNo" width="100px" />
      <el-table-column label="预约状态" align="center" prop="appointStatus" width="100px"  >
        <template v-slot="scope">
          <span v-if="scope.row.exitDockStatus === null || scope.row.exitDockStatus === '0'">
            <el-tag v-if="scope.row.appointStatus==='0'" type="danger">预约失败</el-tag>
            <el-tag v-if="scope.row.appointStatus==='1'" type="success">预约成功</el-tag>
            <el-tag v-if="scope.row.appointStatus==='2'" type="warning">预约取消</el-tag>
          </span>
          <span v-if="scope.row.exitDockStatus==='1'">
            <el-tag v-if="scope.row.exitDockStatus==='1'" type="primary"><strong>已离开月台</strong></el-tag>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="场地编码" align="center" prop="landCode" width="100px" />
      <el-table-column label="库区编码" align="center" prop="storeAreaCode" width="100px" >
        <template slot-scope="scope">
          <el-tag v-if="scope.row.storeAreaCode==='1001'" >包材</el-tag>
          <el-tag v-if="scope.row.storeAreaCode==='1002'" type="success">玻璃南</el-tag>
          <el-tag v-if="scope.row.storeAreaCode==='1003'" type="warning">玻璃北</el-tag>
        </template>
      </el-table-column>
<!--      <el-table-column label="来源系统" align="center" prop="taskSource" width="100px" />-->
      <el-table-column label="承运商" align="center" prop="carrierName" width="100px" />
      <el-table-column label="调度单号" align="center" prop="shipmentCode" width="200px"  />
      <el-table-column label="司机姓名" align="center" prop="driverName" width="100px"  />
      <el-table-column label="司机身份证" align="center" prop="idCard" width="200px"  />
      <el-table-column label="司机手机号" align="center" prop="driverPhone" width="100px"  />
      <el-table-column label="车牌号" align="center" prop="carNo" width="120px" />
      <el-table-column label="挂车牌" align="center" prop="trailerNo" width="120px" />
      <el-table-column label="预约开始时间" align="center" prop="appointStartTime" width="150px" >
        <template slot-scope="scope">
<!--          <span>{{ parseTime(scope.row.appointStartTime, '{y}-{m}-{d}') }}</span>-->
          <span>{{ scope.row.appointStartTime }}</span>
        </template>
      </el-table-column>
      <el-table-column label="预约结束时间" align="center" prop="appointEndTime" width="150px">
        <template slot-scope="scope">
<!--          <span>{{ parseTime(scope.row.appointEndTime, '{y}-{m}-{d}') }}</span>-->
          <span>{{ scope.row.appointEndTime }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作人" align="center" prop="updateBy" width="100px" fixed="right" />
      <el-table-column label="更新时间" align="center" prop="updateTime" width="150px" fixed="right" />
<!--      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="200px">-->
<!--        <template slot-scope="scope">-->
<!--          <el-button-->
<!--            size="mini"-->
<!--            type="text"-->
<!--            icon="el-icon-edit"-->
<!--            @click="handleUpdate(scope.row)"-->
<!--            v-hasPermi="['otb:appointApply:edit']"-->
<!--          >修改</el-button>-->  
<!--          <el-button-->
<!--            size="mini"-->
<!--            type="text"-->
<!--            icon="el-icon-delete"-->
<!--            @click="handleDelete(scope.row)"-->
<!--            v-hasPermi="['otb:appointApply:remove']"-->
<!--          >删除</el-button>-->
<!--        </template>-->
<!--      </el-table-column>-->
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改otb预约申请对话框 -->
    <el-dialog :title="title" :visible.sync="open" center width="700px" append-to-body>
      <el-row>
        <el-col :span="24">
          <el-button v-if="form.bookingCode!==null && form.bookingCode!=='' " type="primary" icon="el-icon-edit" size="mini" @click="cancelAppointApply" :loading="loadFlag">取消预约申请</el-button>
          <el-button v-if="addFlag" type="primary" icon="el-icon-circle-check" size="mini" @click="submitForm" :loading="loadFlag1">保存预约申请</el-button>
          <el-button v-if="!addFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm" :loading="loadFlag2">更新车辆信息</el-button>
          <el-button v-if="!addFlag" type="primary" icon="el-icon-s-promotion" size="mini"  @click="handleExitDock" :loading="loadFlag3">离开园区</el-button>
          <el-button v-if="!addFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" :loading="loadFlag4">删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="预约单号" prop="bookingCode">
          <el-input disabled v-model="form.bookingCode" placeholder="自动生成" readonly />
        </el-form-item>
        <el-form-item label="调度单号" prop="shipmentCode">
          <el-input disabled v-model="form.shipmentCode" placeholder="自动生成" readonly />
        </el-form-item>
        <el-form-item label="司机姓名" prop="driverName">
          <!-- <el-input v-model="form.driverName" placeholder="请输入司机姓名" /> -->
          <el-select
            v-model="form.driverName"
            filterable
            remote
            allow-create
            reserve-keyword
            placeholder="请输入司机姓名"
            :remote-method="selectDriver"
            @change="changeDriverInfo"
            :loading="loading"
            style="width:100%" >
            <el-option v-for="item in driverList" :label="item.label" :key="item.value" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="司机身份证" prop="idCard">
          <el-input v-model="form.idCard" placeholder="请输入司机身份证号" />
        </el-form-item>
        <el-form-item label="司机手机号" prop="driverPhone">
          <el-input v-model="form.driverPhone" placeholder="请输入司机手机号" />
        </el-form-item>
        <el-form-item label="车牌号" prop="carNo">
          <el-input v-model="form.carNo" placeholder="请输入车牌号" />
        </el-form-item>
        <el-form-item label="挂车牌号" prop="trailerNo">
          <el-input v-model="form.trailerNo" placeholder="请输入挂车牌号，没有就填车头车牌" />
        </el-form-item>

        <el-form-item v-if="!addFlag" label="库区" prop="storeAreaCode">
          <el-select v-model="form.storeAreaCode" disabled style="width:100%" >
            <el-option
              v-for="item in storeAreaCodeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="addFlag"  label="库区" prop="storeAreaCode">
          <el-select v-model="form.storeAreaCode" filterable clearable placeholder="请选择库区" style="width:100%" @change="getAppointAbsent">
            <el-option
              v-for="item in storeAreaCodeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-input v-model="form.appointStartTime" placeholder="请输入开始时间" style="display: none" />
        <el-input v-model="form.appointEndTime" placeholder="请输入结束时间" style="display: none" />

        <el-form-item v-if="!addFlag" label="预约日期" prop="appointDate">
          <el-date-picker clearable
                          disabled
                          readonly
                          @change="getAppointAbsent"
                          v-model="form.appointDate"
                          type="date"
                          value-format="yyyy-MM-dd"
                          placeholder="请选择预约日期"
                          style="width:100%" >
          </el-date-picker>
        </el-form-item>
        <el-form-item v-if="addFlag"  label="预约日期" prop="appointDate">
          <el-date-picker clearable
                          @change="getAppointAbsent"
                          v-model="form.appointDate"
                          type="date"
                          value-format="yyyy-MM-dd"
                          placeholder="请选择预约日期"
                          style="width:100%" >
          </el-date-picker>
        </el-form-item>

        <el-form-item v-if="!addFlag" label="预约时间段" prop="appointAbsentSection">
          <el-input v-model="appointAbsentSection" readonly disabled placeholder="预约时间段" />
        </el-form-item>
          <el-form-item v-if="addFlag" label="预约时间段" prop="platformCode">
          <el-select v-model="form.platformCode"
                     filterable
                     clearable
                     @change="initAppointTime(form.platformCode)"
                     @focus="initAppointAbsentSectionOptions"
                     placeholder="请选择预约时间段"
                     style="width:100%" >
            <el-option
              v-for="item in appointAbsentSectionOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { queryAppointAbsent , listAppointApply, getAppointApply, delAppointApply, addAppointApply, updateAppointApply,cancelAppointApply,sendExitDockCommand} from "@/api/system/otb";
import { getDriverMessage } from "@/api/system/driver";
export default {
  name: "AppointApply",
  data() {
    return {
      // 遮罩层
      loading: true,
      addFlag: true,
      loadFlag: false,
      loadFlag1: false,
      loadFlag2: false,
      loadFlag3: false,
      loadFlag4: false,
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
      // otb预约申请表格数据
      applyList: [],
      // 日期范围
      dateRange: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      driverList:[],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        bookingCode: null,
        dockType: null,
        dockNo: null,
        appointStatus: null,
        landCode: null,
        storeAreaCode: null,
        taskSource: null,
        carrierName: null,
        shipmentCode: null,
        driverName: null,
        idCard: null,
        driverPhone: null,
        carNo: null,
        trailerNo: null,
        appointStartTime: null,
        appointEndTime: null,
        extend1: null,
        extend2: null,
        companyId: null,
        // 开始与结束日期的值
        dateRange: []
      },
      storeAreaCodeOptions:[
        {
          value: '1001',
          label: '1001包材'
        }, {
          value: '1002',
          label: '1002玻璃南'
        }, {
          value: '1003',
          label: '1003玻璃北'
        }
      ],
      loadingSection : false,
      appointAbsentSection: null,
      appointAbsentSectionOptions: [],
      // 表单参数
      form: {
        appointDate: null,
        storeAreaCode: null
      },
      // 表单校验
      rules: {
        driverName: [
          { required: true, message: "请填写司机姓名", trigger: "blur" }
        ],
        driverPhone: [
          { required: true, message: "请填写司机手机", trigger: "blur" }
        ],
        carNo: [
          { required: true, message: "请填写车牌号", trigger: "blur" }
        ],
        trailerNo: [
          { required: true, message: "请填写挂车车牌号", trigger: "blur" }
        ],
        storeAreaCode: [
          { required: true, message: "请选择库区", trigger: "change" }
        ],
        appointDate: [
          { required: true, message: "请选择预约日期", trigger: "blur" }
        ],
        platformCode: [
          { required: true, message: "请选择预约时间段", trigger: "change" }
        ]
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询otb预约申请列表 */
    getList() {
      this.loading = true;
      listAppointApply(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.applyList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },

    //取消预约申请
    cancelAppointApply(){
      let self_ = this;
      this.$modal.confirm('是否确认取消车牌'+this.form.carNo+'的预约申请？').then(function() {
        self_.loadFlag = true;
        return cancelAppointApply(self_.form);
      }).then(() => {
        this.open = false;
        this.loadFlag = false;
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(error => {
        this.loadFlag = false;
      });

      // this.loadFlag = true;
      // cancelAppointApply(this.form).then(response => {
      //   this.$modal.msgSuccess("操作成功");
      //   this.open = false;
      //   this.loadFlag = false;
      //   this.getList();
      // }).catch(error => {
      //   this.loadFlag = false;
      // })
    },
    initAppointTime(val) {
      let selectItem = {};
      for(let i = 0; i < this.appointAbsentSectionOptions.length; i++){
        let item = this.appointAbsentSectionOptions[i];
        if(item.value === val){
          selectItem = item;
          break;
        }
      }
      if(selectItem.label !== ''){
        let timeSectionStart = selectItem.label.split("-")[0];
        let timeSectionEnd = selectItem.label.split("-")[1];
        this.form.appointStartTime = this.form.appointDate+" " + timeSectionStart+":00";
        this.form.appointEndTime = this.form.appointDate+" " + timeSectionEnd+":00";
      }
    },

    initAppointAbsentSectionOptions(){
      if(this.form.appointDate === '' || this.form.appointDate===null ||this.form.storeAreaCode === '' || this.form.storeAreaCode===null ){
        this.$modal.msgWarning("请先选择预约日期与库区");
        return;
      }
    },
    getAppointAbsent(){
      this.loadingSection = true;
      // this.form.platformCode = '';
      if(this.form.appointDate==='' || this.form.appointDate===null ||this.form.storeAreaCode === '' || this.form.storeAreaCode===null ){
        return;
      }
      let params = {appointDate: this.form.appointDate, storeAreaCode: this.form.storeAreaCode}
      queryAppointAbsent(params).then(response => {
        if(response.code === 200){
          this.appointAbsentSectionOptions = [];
          let times = response.data;
          times.forEach(item => {
            let timeItem = {
              value: item.platformCode,
              label: item.time
            }
            this.appointAbsentSectionOptions.push(timeItem);
          })
        }
        this.loadingSection = false;
      }).catch(error => {
        console.log("err::::"+error)
        this.loadingSection = false;
      })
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
        bookingCode: null,
        dockType: null,
        dockNo: null,
        appointStatus: "0",
        landCode: null,
        storeAreaCode: null,
        taskSource: null,
        carrierName: null,
        shipmentCode: null,
        driverName: null,
        idCard: null,
        driverPhone: null,
        carNo: null,
        trailerNo: null,
        appointDate: null,
        appointStartTime: null,
        appointEndTime: null,
        extend1: null,
        extend2: null,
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
      this.resetForm("queryForm") ;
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
      this.addFlag = true;
      this.title = "添加otb预约申请";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.addFlag = false;
      this.appointAbsentSection = null;

      const id = row.id || this.ids
      getAppointApply(id).then(response => {
        this.form = response.data;
        let start = this.form.appointStartTime.substring(11,16)
        let end = this.form.appointEndTime.substring(11,16)
        this.appointAbsentSection = start + ' - ' + end;
        this.open = true;
        this.title = "编辑otb预约申请";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            this.loadFlag2 = true;
            updateAppointApply(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.loadFlag2 = false;
              this.getList();
            }).catch(error => {
              this.loadFlag2 = false;
            });
          } else {
            this.loadFlag1 = true;
            addAppointApply(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.loadFlag1 = false;
              this.getList();
            }).catch(error => {
              this.loadFlag1 = false;
            });
          }
        }
      });
    },

    selectDriver(queryDriver){
      getDriverMessage(queryDriver).then(res =>{
        this.driverList = res.data.map(item => {
          let entity = {'key': item.id,'value': item.driverName, 'label': item.driverName, 'driverPhone':item.driverPhone,'idCard':item.idCard, 'carNo':item.carNo,'trailerNo':item.trailerNo}
          return entity;
          })
      })
    },
    changeDriverInfo(currVal){
        let itmeCopy;
      for(let i=0;i<this.driverList.length;i++){
        let idVal = this.driverList[i].value;
        if( idVal == currVal){
            itmeCopy = this.driverList[i];
            break;
        }
      }
      if(typeof(itmeCopy)!=='undefined'){
        this.form.driverPhone=itmeCopy.driverPhone;
        this.form.idCard=itmeCopy.idCard;
        this.form.carNo = itmeCopy.carNo;
        this.form.trailerNo = itmeCopy.trailerNo;
      }
    },
    handleExitDock(row){
      if(row===undefined || this.form.id === '' || this.form.id === null || this.form.id === undefined){
        this.$modal.msgWarning("预约ID不能为空");
        return false;
      }
      if(this.form.appointStatus !== '1'){
        this.$modal.msgWarning("预约成功才能离开园区");
        return false;
      }
      if(this.form.dockNo === '' || this.form.dockNo === null || this.form.dockNo === undefined){
        this.$modal.msgWarning("月台数据不能为空");
        return false;
      }
      let self_ = this;
      this.$modal.confirm('是否确认将编号为"' + this.form.carNo + '"车辆离开园区？').then(function() {
        self_.loadFlag3 = true;
        return sendExitDockCommand(self_.form);
      }).then(() => {
        this.open = false;
        this.loadFlag3 = false;
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(error => {
        this.loadFlag3 = false;
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      let ids = [];
      if(row===undefined || ids === '' || ids === null || ids === undefined){
        ids[0] = this.form.id;
      }else{
        ids = row.id || this.ids;
      }
      let self_ = this;
      this.$modal.confirm('是否确认删除otb预约申请编号为"' + ids + '"的数据项？').then(function() {
        self_.loadFlag4 = true;
        return delAppointApply(ids);
      }).then(() => {
        this.open = false;
        this.loadFlag4 = false;
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(error => {
        this.loadFlag4 = false;
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('/system/otb/appointApply/export', {
        ...this.queryParams
      }, `appointApply_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
